import { Prism } from "prism-react-renderer";

// Must be imported BEFORE any prismjs/components/prism-* grammar files so ESM
// hoisting guarantees globalThis.Prism is initialized when grammars register.
(globalThis as unknown as { Prism: typeof Prism }).Prism = Prism;

export { Prism };
