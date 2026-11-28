// The facts the privacy and cookie policies need that the code can't know.
// They come from environment variables (runtimeConfig.public.legal in nuxt.config.ts),
// so personal details stay out of the repository:
//   NUXT_PUBLIC_LEGAL_CONTROLLER       your name or company name
//   NUXT_PUBLIC_LEGAL_ADDRESS          optional postal address
//   NUXT_PUBLIC_LEGAL_EMAIL            contact address for privacy questions
//   NUXT_PUBLIC_LEGAL_AUTHORITY_NAME   your data protection authority
//   NUXT_PUBLIC_LEGAL_AUTHORITY_URL    its website
//   NUXT_PUBLIC_LEGAL_LOG_RETENTION    how long the host keeps request logs, e.g. "1 day"
// Until the required ones are set, the pages show [placeholders] and a "Draft" notice.
export function useLegalDetails() {
  const legal = useRuntimeConfig().public.legal

  const details = {
    controller: legal.controller || '[Your name or company name]',
    address: legal.address,
    email: legal.email || '[privacy@example.com]',
    hosting: 'Vercel Inc., USA',
    logRetention: legal.logRetention || '[number of] days',
    authority: {
      name: legal.authorityName || '[Data protection authority]',
      url: legal.authorityUrl || '#'
    }
  }

  const draft = !legal.controller || !legal.email || !legal.authorityName || !legal.authorityUrl || !legal.logRetention

  return { details, draft }
}
