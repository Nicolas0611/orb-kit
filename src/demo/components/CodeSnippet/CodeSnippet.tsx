import './CodeSnippet.css'
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard/useCopyToClipboard.js'
import { CheckIcon, CopyIcon } from '../icons/icons.js'

export interface CodeSnippetProps {
  title: string
  code: string
}

/** A block of code with a copy button. */
export function CodeSnippet({ title, code }: CodeSnippetProps) {
  const { copied, copy } = useCopyToClipboard()
  return (
    <>
      <div className="code-head">
        <h3>{title}</h3>
        <button type="button" className="ghost-button compact" onClick={() => void copy(code)}>
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="code">
        <code>{code}</code>
      </pre>
    </>
  )
}
