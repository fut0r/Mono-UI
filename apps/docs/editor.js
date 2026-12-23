import {basicSetup} from 'codemirror'
import {EditorView} from '@codemirror/view'
import {html} from '@codemirror/lang-html'
import {css} from '@codemirror/lang-css'
import {javascript} from '@codemirror/lang-javascript'
const languages={html,css,js:javascript}
export function edit(parent,type,doc) {
  return new EditorView({
    parent,doc,
    extensions:[basicSetup,languages[type](),EditorView.lineWrapping,
      EditorView.contentAttributes.of({'aria-label':type.toUpperCase()+' editor',autocapitalize:'off',spellcheck:'false'}),
      EditorView.theme({
        '&':{color:'#202735',backgroundColor:'#fff',height:'100%'},
        '.cm-scroller':{fontFamily:'var(--mono-font-code)',fontSize:'14px',overflow:'auto'},
        '.cm-content':{paddingBlock:'12px'},
        '.cm-gutters':{backgroundColor:'#f2f4f8',color:'#586174',border:'none'},
        '.cm-activeLine':{backgroundColor:'#f3f5ff'}
      })]
  })
}
