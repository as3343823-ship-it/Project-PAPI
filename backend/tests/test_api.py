import http.client
import json
import os
import socket
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, patch
from urllib.error import HTTPError, URLError
from urllib.request import Request as URLRequest, urlopen
from uuid import UUID

from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from starlette.requests import Request as StarletteRequest

from backend.auth import AuthenticatedUser, current_user
from backend.main import app, health_check, http_error_handler
from backend.routers.admin import (
    BirdCreate,
    MediaCreate,
    create_bird,
    require_admin,
)
from backend.routers.ai import _check_quota, _validate_image
from backend.routers.birds import get_bird, list_birds
from backend.routers.user_data import list_favorites
from backend.routers.users import ProfileUpdate, register, update_my_profile
from backend.services.supabase import SupabaseError, SupabaseResponse, _request_json


ROOT = Path(__file__).resolve().parents[2]


def run_immediate_coroutine(coroutine):
    """Run a mocked route coroutine that must finish without scheduling I/O."""
    try:
        coroutine.send(None)
    except StopIteration as result:
        return result.value
    finally:
        coroutine.close()
    raise AssertionError("A mocked route coroutine unexpectedly suspended.")


def loopback_tcp_available() -> bool:
    """Detect runners that forbid local TCP before attempting live Uvicorn tests."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as listener:
            listener.bind(("127.0.0.1", 0))
            listener.listen(1)
            listener.settimeout(0.5)
            address = listener.getsockname()
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as client:
                client.settimeout(0.5)
                client.connect(address)
                accepted, _ = listener.accept()
                accepted.close()
        return True
    except OSError:
        return False


class BackendApiTests(unittest.TestCase):
    def test_documented_uvicorn_command_resolves_the_app(self) -> None:
        result = subprocess.run(
            [sys.executable, "-m", "uvicorn", "backend.main:app", "--help"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            timeout=15,
            check=True,
        )
        self.assertIn("--host", result.stdout)
        self.assertIn("backend.main:app", result.args)

    def test_documented_uvicorn_command_serves_health(self) -> None:
        if not loopback_tcp_available():
            self.skipTest("O ambiente de execução bloqueia ligações TCP locais.")
        with socket.socket() as probe:
            probe.bind(("127.0.0.1", 0))
            port = probe.getsockname()[1]
        env = os.environ.copy()
        env.pop("SUPABASE_URL", None)
        env.pop("SUPABASE_ANON_KEY", None)
        env.pop("SUPABASE_PUBLISHABLE_KEY", None)
        process = subprocess.Popen(
            [
                sys.executable,
                "-m",
                "uvicorn",
                "backend.main:app",
                "--host",
                "127.0.0.1",
                "--port",
                str(port),
            ],
            cwd=ROOT,
            env=env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        try:
            deadline = time.monotonic() + 12
            payload = None
            while time.monotonic() < deadline:
                if process.poll() is not None:
                    self.fail("Uvicorn terminou antes de servir /health.")
                try:
                    with urlopen(f"http://127.0.0.1:{port}/health", timeout=1) as response:
                        payload = json.loads(response.read())
                    break
                except (URLError, TimeoutError, OSError):
                    time.sleep(0.1)
            self.assertEqual(payload, {"status": "ok"})

            for path, expected_status, expected_error in (
                ("/api/birds/?page=0", 422, "validation_error"),
                ("/api/birds/", 503, "supabase_not_configured"),
                ("/api/users/me", 401, "unauthorized"),
                ("/api/me/favorites", 401, "unauthorized"),
                ("/api/me/progress", 401, "unauthorized"),
                ("/api/me/preferences", 401, "unauthorized"),
                ("/api/me/observations", 401, "unauthorized"),
            ):
                with self.assertRaises(HTTPError) as error:
                    urlopen(f"http://127.0.0.1:{port}{path}", timeout=2)
                self.assertEqual(error.exception.code, expected_status)
                self.assertEqual(json.loads(error.exception.read())["error"]["code"], expected_error)

            registration = URLRequest(
                f"http://127.0.0.1:{port}/api/users/register",
                data=b"{}",
                method="POST",
            )
            with self.assertRaises(HTTPError) as error:
                urlopen(registration, timeout=2)
            self.assertEqual(error.exception.code, 501)
            self.assertEqual(json.loads(error.exception.read())["error"]["code"], "not_implemented")
        finally:
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=5)

    def test_uvicorn_rejects_oversized_classification_request(self) -> None:
        if not loopback_tcp_available():
            self.skipTest("O ambiente de execução bloqueia ligações TCP locais.")
        with socket.socket() as probe:
            probe.bind(("127.0.0.1", 0))
            port = probe.getsockname()[1]
        env = os.environ.copy()
        process = subprocess.Popen(
            [
                sys.executable,
                "-m",
                "uvicorn",
                "backend.main:app",
                "--host",
                "127.0.0.1",
                "--port",
                str(port),
            ],
            cwd=ROOT,
            env=env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        try:
            deadline = time.monotonic() + 12
            connection = None
            response = None
            while time.monotonic() < deadline:
                if process.poll() is not None:
                    self.fail("Uvicorn terminou antes do teste de limite do upload.")
                try:
                    connection = http.client.HTTPConnection("127.0.0.1", port, timeout=2)
                    connection.request(
                        "POST",
                        "/api/ai/classify",
                        body=b"",
                        headers={"Content-Length": str(11 * 1024 * 1024)},
                    )
                    response = connection.getresponse()
                    break
                except (OSError, TimeoutError):
                    if connection:
                        connection.close()
                    time.sleep(0.1)
            self.assertIsNotNone(response)
            self.assertEqual(response.status, 413)
            payload = json.loads(response.read())
            self.assertEqual(payload["error"]["code"], "payload_too_large")
            connection.close()
        finally:
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=5)

    def test_health_returns_ok(self) -> None:
        self.assertEqual(health_check(), {"status": "ok"})

    def test_openapi_contains_primary_api_routes_and_query_constraints(self) -> None:
        paths = app.openapi()["paths"]
        for path in (
            "/health",
            "/api/birds/",
            "/api/birds/{bird_id}",
            "/api/users/me",
            "/api/me/favorites",
            "/api/me/observations",
            "/api/ai/classify",
        ):
            self.assertIn(path, paths)
        page = next(p for p in paths["/api/birds/"]["get"]["parameters"] if p["name"] == "page")
        self.assertEqual(page["schema"]["minimum"], 1)

    def test_private_openapi_routes_require_bearer_authentication(self) -> None:
        paths = app.openapi()["paths"]
        for path, method in (
            ("/api/users/me", "get"),
            ("/api/me/favorites", "get"),
            ("/api/me/observations", "get"),
            ("/api/ai/classify", "post"),
        ):
            operation = paths[path][method]
            security = operation.get("security", [])
            self.assertTrue(security)

    def test_rls_migrations_cover_private_tables_and_private_storage(self) -> None:
        migration_dir = ROOT / "supabase" / "migrations"
        migration_text = "\n".join(
            path.read_text(encoding="utf-8")
            for path in sorted(migration_dir.glob("*.sql"))
        )
        for table in (
            "bird_favorites",
            "profiles",
            "observations",
            "user_learning_progress",
            "user_preferences",
        ):
            self.assertRegex(migration_text, rf"(?is)alter table public\.{table} enable row level security")
            self.assertRegex(migration_text, rf"(?is)auth\.uid\(\)\s*=\s*user_id")
        self.assertIn("observation_images_read_own", migration_text)
        self.assertIn("(storage.foldername(name))[1] = auth.uid()::text", migration_text)

    def test_frontend_configuration_contains_no_privileged_key_names(self) -> None:
        frontend_dir = ROOT / "frontend"
        env_example = (frontend_dir / ".env.example").read_text(encoding="utf-8")
        frontend_source = "\n".join(
            child.read_text(encoding="utf-8")
            for child in (frontend_dir / "src").rglob("*")
            if child.is_file() and child.suffix in {".ts", ".tsx", ".js", ".jsx", ".mjs", ".mts", ".json"}
        )
        env_assignments = "\n".join(
            line for line in env_example.splitlines()
            if line and not line.lstrip().startswith("#")
        )
        actual_code = env_assignments + "\n" + frontend_source
        self.assertNotRegex(
            actual_code,
            r"""(?is)
            (?:SUPABASE_(?:URL|ANON_KEY|PUBLISHABLE_KEY|SERVICE_ROLE_KEY)\s*=|process\.env\.EXPO_PUBLIC_[A-Z_]+)\s*
            [^;\n]*?(?:service_role|sb_secret_|sb_secret[A-Z0-9_-]*)
            """,
        )

    def test_http_errors_use_the_documented_envelope(self) -> None:
        scope = {
            "type": "http",
            "method": "POST",
            "path": "/api/users/register",
            "headers": [],
            "query_string": b"",
            "server": ("test", 80),
            "client": ("test", 123),
            "scheme": "http",
        }
        response = run_immediate_coroutine(
            http_error_handler(StarletteRequest(scope), HTTPException(status_code=501, detail="Not available"))
        )
        self.assertEqual(response.status_code, 501)
        self.assertEqual(
            json.loads(response.body),
            {"error": {"code": "not_implemented", "message": "Not available"}},
        )

    def test_catalog_reports_missing_supabase_configuration(self) -> None:
        async def unavailable(*_args, **_kwargs):
            raise SupabaseError("supabase_not_configured", "Not configured.", 503)

        with patch("backend.routers.birds.request_json", unavailable):
            with self.assertRaises(SupabaseError) as error:
                run_immediate_coroutine(
                    list_birds(
                        page=1,
                        page_size=20,
                        q=None,
                        habitat=None,
                        rarity=None,
                        conservation_status=None,
                        endemic=None,
                    )
                )
        self.assertEqual(error.exception.status_code, 503)
        self.assertEqual(error.exception.code, "supabase_not_configured")

    def test_publishable_key_is_not_sent_as_a_bearer_token(self) -> None:
        class Response:
            headers = {}
            status = 200

            def __enter__(self):
                return self

            def __exit__(self, *_args):
                return None

            def read(self):
                return b"[]"

        with patch.dict(
            os.environ,
            {
                "SUPABASE_URL": "https://project.example.supabase.co",
                "SUPABASE_PUBLISHABLE_KEY": "sb_publishable_example",
            },
            clear=True,
        ), patch("backend.services.supabase.urlopen", return_value=Response()) as open_url:
            _request_json("GET", "/rest/v1/birds")
        request = open_url.call_args.args[0]
        self.assertEqual(request.get_header("Apikey"), "sb_publishable_example")
        self.assertIsNone(request.get_header("Authorization"))

    def test_rarity_migration_preserves_legacy_values_and_separates_status(self) -> None:
        migration_dir = ROOT / "supabase" / "migrations"
        migration_005 = (migration_dir / "20261114000500_initial_schema.sql").read_text(encoding="utf-8")
        migration_006 = (migration_dir / "20261114000600_catalog_and_user_data.sql").read_text(encoding="utf-8")
        self.assertIn("legacy_rarity_label", migration_005)
        self.assertNotRegex(migration_005, r"(?i)drop\s+column\s+rarity\b")
        self.assertNotIn("ALTER COLUMN rarity_id SET NOT NULL", migration_005)
        self.assertIn("conservation_status", migration_006)

    def test_privileged_supabase_key_is_rejected(self) -> None:
        with patch.dict(
            os.environ,
            {
                "SUPABASE_URL": "https://project.example.supabase.co",
                "SUPABASE_PUBLISHABLE_KEY": "sb_secret_do_not_use",
            },
            clear=True,
        ):
            with self.assertRaises(SupabaseError) as error:
                _request_json("GET", "/rest/v1/birds")
        self.assertEqual(error.exception.code, "privileged_key_rejected")

    def test_catalog_normalizes_rarity_separately_from_conservation(self) -> None:
        record = {
            "id": "b64d2d88-7100-4028-a4aa-2251d9d82b96",
            "name": "Nome comum verificado",
            "scientific_name": "Avis angolensis",
            "rarity": "Em perigo",
            "rarities": {"name": "Rara"},
            "conservation_status": "Vulnerável",
        }
        fake = AsyncMock(return_value=SupabaseResponse([record], "5-5/17", 200))
        with patch("backend.routers.birds.request_json", fake):
            payload = run_immediate_coroutine(
                list_birds(
                    page=2,
                    page_size=5,
                    q="angolensis",
                    habitat=None,
                    rarity=None,
                    conservation_status="Vulnerável",
                    endemic=None,
                )
            )
        self.assertEqual((payload["page"], payload["page_size"], payload["total"]), (2, 5, 17))
        item = payload["items"][0]
        self.assertEqual(item["rarity"], "Rara")
        self.assertEqual(item["legacy_rarity_label"], "Em perigo")
        self.assertEqual(item["conservation_status"], "Vulnerável")
        self.assertEqual(fake.await_args.kwargs["query"]["offset"], "5")

    def test_unknown_species_returns_404(self) -> None:
        fake = AsyncMock(return_value=SupabaseResponse([], None, 200))
        bird_id = UUID("b64d2d88-7100-4028-a4aa-2251d9d82b96")
        with patch("backend.routers.birds.request_json", fake):
            with self.assertRaises(HTTPException) as error:
                run_immediate_coroutine(get_bird(bird_id))
        self.assertEqual(error.exception.status_code, 404)

    def test_private_route_rejects_missing_and_expired_tokens(self) -> None:
        with self.assertRaises(HTTPException) as missing:
            run_immediate_coroutine(current_user(None))
        self.assertEqual(missing.exception.status_code, 401)

        authenticate = AsyncMock(side_effect=SupabaseError("unauthorized", "Sessão inválida.", 401))
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials="expired-token")
        with patch("backend.auth.authenticate", authenticate):
            with self.assertRaises(HTTPException) as expired:
                run_immediate_coroutine(current_user(credentials))
        self.assertEqual(expired.exception.status_code, 401)

    def test_valid_identity_comes_from_supabase_and_preserves_the_user_token(self) -> None:
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials="user-a-token")
        authenticate = AsyncMock(return_value={"id": "user-a", "email": "ana@example.org"})
        with patch("backend.auth.authenticate", authenticate):
            user = run_immediate_coroutine(current_user(credentials))
        self.assertEqual((user.id, user.email, user.access_token), ("user-a", "ana@example.org", "user-a-token"))
        authenticate.assert_awaited_once_with("user-a-token")

    def test_private_data_query_is_scoped_to_verified_user_and_uses_their_token(self) -> None:
        verified_user = AuthenticatedUser(id="user-a", access_token="user-a-token")
        fake = AsyncMock(return_value=SupabaseResponse([], None, 200))
        with patch("backend.routers.user_data.request_json", fake):
            result = run_immediate_coroutine(list_favorites(verified_user))
        self.assertEqual(result, {"items": []})
        self.assertEqual(fake.await_args.args, ("GET", "/rest/v1/bird_favorites"))
        self.assertEqual(fake.await_args.kwargs["access_token"], "user-a-token")
        self.assertEqual(fake.await_args.kwargs["query"]["user_id"], "eq.user-a")

    def test_profile_update_uses_verified_uid_not_client_supplied_uid(self) -> None:
        verified_user = AuthenticatedUser(id="user-a", access_token="user-a-token")
        fake = AsyncMock(return_value=SupabaseResponse([], None, 200))
        with patch("backend.routers.users.request_json", fake):
            run_immediate_coroutine(update_my_profile(ProfileUpdate(display_name="Ana Silva"), verified_user))
        self.assertEqual(fake.await_args.kwargs["access_token"], "user-a-token")
        self.assertEqual(fake.await_args.kwargs["body"], {"user_id": "user-a", "display_name": "Ana Silva"})

    def test_profile_migration_copies_name_metadata_and_limits_access(self) -> None:
        migration = (
            ROOT / "supabase" / "migrations" / "20261121000100_auth_profile_metadata.sql"
        ).read_text(encoding="utf-8")
        self.assertIn("NEW.raw_user_meta_data ->> 'full_name'", migration)
        self.assertIn("NEW.raw_user_meta_data ->> 'name'", migration)
        self.assertRegex(migration, r"(?is)revoke all on public\.profiles from public, anon")
        self.assertRegex(migration, r"(?is)grant select, insert, update on public\.profiles to authenticated")
        self.assertRegex(migration, r"(?is)auth\.uid\(\)\s*=\s*user_id")

    def test_role_migration_assigns_default_user_role_server_side(self) -> None:
        migration = (
            ROOT / "supabase" / "migrations" / "20261114000400_security_hardening.sql"
        ).read_text(encoding="utf-8")
        self.assertRegex(migration, r"(?is)values\s*\(new\.id,\s*'user'\)")
        self.assertNotRegex(migration, r"(?is)raw_user_meta_data\s*->>\s*'role'")
        self.assertIn('"admins_manage_user_roles"', migration)

    def test_ai_quota_limits_requests_per_user(self) -> None:
        with patch.dict(os.environ, {"AI_REQUESTS_PER_MINUTE": "1"}), patch(
            "backend.routers.ai._REQUEST_TIMES", {}
        ):
            _check_quota("user-a")
            with self.assertRaises(HTTPException) as error:
                _check_quota("user-a")
        self.assertEqual(error.exception.status_code, 429)

    def test_ai_upload_verifies_real_image_contents(self) -> None:
        try:
            from PIL import Image
        except ImportError:
            self.skipTest("Pillow não está instalado neste ambiente de teste.")

        with tempfile.TemporaryDirectory(prefix="olondjila-test-") as directory:
            path = Path(directory) / "valid.png"
            Image.new("RGB", (8, 8), color="white").save(path, format="PNG")
            _validate_image(path, "image/png")
            path.write_bytes(b"not an image")
            with self.assertRaises(ValueError):
                _validate_image(path, "image/png")

    def test_unimplemented_registration_is_not_reported_as_success(self) -> None:
        with self.assertRaises(HTTPException) as error:
            register()
        self.assertEqual(error.exception.status_code, 501)

    def test_admin_role_is_verified_server_side(self) -> None:
        user = AuthenticatedUser(id="user-a", access_token="user-a-token")
        role = AsyncMock(return_value=SupabaseResponse("user", None, 200))
        with patch("backend.routers.admin.request_json", role):
            with self.assertRaises(HTTPException) as error:
                run_immediate_coroutine(require_admin(user))
        self.assertEqual(error.exception.status_code, 403)
        self.assertEqual(role.await_args.kwargs["access_token"], "user-a-token")

    def test_admin_is_allowed_by_verified_role(self) -> None:
        user = AuthenticatedUser(id="admin-a", access_token="admin-token")
        role = AsyncMock(return_value=SupabaseResponse("admin", None, 200))
        with patch("backend.routers.admin.request_json", role):
            verified = run_immediate_coroutine(require_admin(user))
        self.assertIs(verified, user)

    def test_admin_create_bird_uses_the_user_token_and_returns_the_created_record(self) -> None:
        user = AuthenticatedUser(id="admin-a", access_token="admin-token")
        created = {
            "id": "b64d2d88-7100-4028-a4aa-2251d9d82b96",
            "name": "Turaco de Angola",
            "scientific_name": "Tauraco erythrolophus",
            "is_active": True,
            "common_names": ["Turaco"],
        }
        fake = AsyncMock(return_value=SupabaseResponse([created], None, 201))
        payload = BirdCreate(
            name="Turaco de Angola",
            scientific_name="Tauraco erythrolophus",
            common_names=["Turaco"],
        )
        with patch("backend.routers.admin.request_json", fake):
            result = run_immediate_coroutine(create_bird(payload, user))
        self.assertEqual(result["name"], "Turaco de Angola")
        self.assertEqual(result["common_names"], ["Turaco"])
        self.assertEqual(fake.await_args.kwargs["access_token"], "admin-token")
        self.assertEqual(fake.await_args.kwargs["body"]["scientific_name"], "Tauraco erythrolophus")
        self.assertIn("updated_at", fake.await_args.kwargs["body"])

    def test_media_requires_credit_license_and_source(self) -> None:
        from pydantic import ValidationError

        with self.assertRaises(ValidationError):
            MediaCreate(
                kind="image",
                url="https://example.org/photo.jpg",
                credit="",
                license="CC0 1.0",
                source_url="https://example.org/source",
            )
        with self.assertRaises(ValidationError):
            MediaCreate(
                kind="audio",
                url="https://example.org/song.mp3",
                credit="Autor",
                license="CC BY 4.0",
                source_url="ftp://invalid",
            )

    def test_admin_routes_are_private_in_openapi(self) -> None:
        paths = app.openapi()["paths"]
        for path in (
            "/api/admin/birds",
            "/api/admin/birds/{bird_id}",
            "/api/admin/birds/{bird_id}/media",
            "/api/admin/media/{media_id}",
        ):
            self.assertIn(path, paths)
            for operation in paths[path].values():
                self.assertTrue(operation.get("security"))

    def test_media_migration_declares_admin_writes_and_audio_bucket(self) -> None:
        migration = (
            ROOT / "supabase" / "migrations" / "20261211000000_bird_media_admin.sql"
        ).read_text(encoding="utf-8")
        self.assertIn("create table if not exists public.bird_media", migration)
        self.assertIn('"admins_manage_birds"', migration)
        self.assertIn("public.get_user_role() = 'admin'", migration)
        self.assertIn("grant insert, update, delete on public.birds to authenticated", migration)
        self.assertIn("'bird-audio'", migration)
        self.assertIn("is_primary", migration)


if __name__ == "__main__":
    unittest.main()
