import { basicSetup } from 'codemirror'
import { EditorView } from '@codemirror/view'
import { classHighlighter } from '@lezer/highlight'
import { syntaxHighlighting } from '@codemirror/language'
import { html } from '@codemirror/lang-html'
import { css } from '@codemirror/lang-css'
import { javascript } from '@codemirror/lang-javascript'
const languages = { html, css, js: javascript }
export function edit(parent, type, doc) {
  return new EditorView({
    parent,
    doc,
    extensions: [
      syntaxHighlighting(classHighlighter),
      basicSetup,
      languages[type](),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({
        'aria-label':
          document.documentElement.lang === 'ar'
            ? 'محرّر ' + type.toUpperCase()
            : type.toUpperCase() + ' editor',
        autocapitalize: 'off',
        spellcheck: 'false',
      }),
      EditorView.theme({
        '&': { color: 'var(--ink)', backgroundColor: 'var(--paper)', height: '100%' },
        '.cm-scroller': { fontFamily: 'var(--mono-font-code)', fontSize: '14px', overflow: 'auto' },
        '.cm-content': { paddingBlock: '12px' },
        '.cm-gutters': { backgroundColor: 'var(--canvas)', color: 'var(--muted)', border: 'none' },
        '.cm-cursor': { borderLeftColor: 'var(--ink)' },
        '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--hover)' },
        '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': {
          backgroundColor: 'var(--selected)',
        },
      }),
    ],
  })
}
