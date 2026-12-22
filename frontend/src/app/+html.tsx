import { useServerDocumentContext } from 'expo-router/html';

/**
 * Documento HTML da versão Web do Olondjila.
 *
 * - Idioma fixo em português de Portugal (o produto é integralmente em PT-PT).
 *   Cor da barra de endereço e metadescrição para partilha em redes sociais.
 */
export default function RootHtml() {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();

  return (
    <html lang="pt-PT" {...htmlAttributes}>
      <head>
        {headNodes}
        <meta charSet="utf-8" />
        <meta name="description" content="Olondjila — guia de campo das aves de Angola. Identificação por fotografia, fichas com habitat, conservação e fontes citadas." />
        <meta name="theme-color" content="#0f2e22" />
      </head>
      <body {...bodyAttributes}>{bodyNodes}</body>
    </html>
  );
}
