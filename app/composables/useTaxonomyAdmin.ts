export type TaxonomyKind = 'category' | 'tag'
export interface TaxonomyInput { name: string, slug?: string, description?: string | null }

const kinds = {
  category: {
    label: 'Category',
    path: 'categories',
    usage: (posts: number) => `The ${posts === 1 ? 'post' : `${posts} posts`} in it will have no category.`
  },
  tag: {
    label: 'Tag',
    path: 'tags',
    usage: (posts: number) => `It's removed from the ${posts === 1 ? 'post that uses' : `${posts} posts that use`} it.`
  }
}

// Adding, changing and deleting categories and tags, shared by their admin pages
export function useTaxonomyAdmin(kind: TaxonomyKind) {
  const { label, path, usage } = kinds[kind]
  const toast = useToast()
  const confirm = useConfirm()
  const saving = ref(false)

  function showError(title: string, err: any) {
    toast.add({ title, description: err?.data?.message ?? err.message, color: 'error' })
  }

  async function save(url: string, method: 'POST' | 'PUT', body: TaxonomyInput, title: string) {
    saving.value = true
    try {
      await $fetch<unknown>(url, { method, body })
      toast.add({ title, color: 'success', icon: 'i-lucide-check' })
      await navigateTo(`/admin/${path}`)
    }
    catch (err) {
      showError('Save failed', err)
    }
    finally {
      saving.value = false
    }
  }

  const create = (body: TaxonomyInput) => save(`/api/admin/${path}`, 'POST', body, `${label} added`)
  const update = (id: number, body: TaxonomyInput) => save(`/api/admin/${path}/${id}`, 'PUT', body, `${label} saved`)

  /** Asks first; returns whether it was deleted */
  async function remove(item: { id: number, name: string, posts: number }) {
    const confirmed = await confirm({
      title: `Delete this ${kind}?`,
      text: `"${item.name}" will be deleted. This can't be undone.`,
      note: item.posts ? usage(item.posts) : undefined
    })
    if (!confirmed) return false
    try {
      await $fetch<unknown>(`/api/admin/${path}/${item.id}`, { method: 'DELETE' })
      toast.add({ title: `${label} deleted`, icon: 'i-lucide-trash-2' })
      return true
    }
    catch (err) {
      showError('Delete failed', err)
      return false
    }
  }

  return { saving, create, update, remove }
}
