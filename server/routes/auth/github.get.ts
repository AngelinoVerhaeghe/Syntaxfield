import { createError, sendRedirect } from 'nuxt/server'

export default defineOAuthGitHubEventHandler({
  config: { emailRequired: false },

  async onSuccess(event, { user }) {
    const { adminGithubLogin } = useRuntimeConfig()

    if (!adminGithubLogin || user.login.toLowerCase() !== adminGithubLogin.toLowerCase()) {
      throw createError({ statusCode: 403, statusMessage: 'Access denied' })
    }

    await setUserSession(event, {
      user: {
        login: user.login,
        name: user.name,
        avatar: user.avatar_url
      }
    })

    return sendRedirect(event, '/admin')
  },

  onError(event, error) {
    console.error('GitHub OAuth error', error)
    return sendRedirect(event, '/')
  }
})
