// Atributos de la API declarativa de WebMCP
/* eslint-disable @typescript-eslint/no-unused-vars -- los genéricos tienen que coincidir con los de React */
// (https://developer.chrome.com/docs/ai/webmcp/declarative-api).
import "react"

declare module "react" {
  interface FormHTMLAttributes<T> {
    toolname?: string
    tooldescription?: string
    toolautosubmit?: boolean | ""
  }
  interface InputHTMLAttributes<T> {
    toolparamdescription?: string
  }
  interface SelectHTMLAttributes<T> {
    toolparamdescription?: string
  }
  interface TextareaHTMLAttributes<T> {
    toolparamdescription?: string
  }
}
