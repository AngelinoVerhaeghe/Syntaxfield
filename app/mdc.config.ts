import { defineConfig } from '@nuxtjs/mdc/config'

// Nuxt MDC turns tabs in code blocks into spaces. That breaks copied code where tabs matter
// (Go, Makefiles), so this puts the original text back; main.css shows tabs four wide.
interface TreeNode {
  type: string
  tagName?: string
  value?: string
  data?: { hProperties?: Record<string, unknown> }
  properties?: Record<string, unknown>
  children?: TreeNode[]
}

function walk(node: TreeNode, visit: (node: TreeNode) => void) {
  visit(node)
  node.children?.forEach(child => walk(child, visit))
}

// Markdown: remember the text of a code block that has tabs…
function rememberTabs() {
  return (tree: TreeNode) => walk(tree, (node) => {
    if (node.type !== 'code' || !node.value?.includes('\t')) return
    node.data = { ...node.data, hProperties: { ...node.data?.hProperties, original: node.value } }
  })
}

// …HTML: and use it instead of the version with spaces, before the code is highlighted
function restoreTabs() {
  return (tree: TreeNode) => walk(tree, (node) => {
    const code = node.tagName === 'pre' ? node.children?.[0] : undefined
    if (typeof code?.properties?.original !== 'string') return
    const text = `${code.properties.original}\n`
    delete code.properties.original
    node.properties = { ...node.properties, code: text }
    code.children = [{ type: 'text', value: text }]
  })
}

export default defineConfig({
  unified: {
    remark: processor => processor.use(rememberTabs),
    rehype: processor => processor.use(restoreTabs)
  }
})
