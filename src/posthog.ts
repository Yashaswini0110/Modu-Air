import { onAuthStateChanged } from 'firebase/auth'
import posthog from 'posthog-js'
import { auth, isFirebaseConfigured } from './services/firebase'

const posthogKey = import.meta.env.VITE_POSTHOG_KEY
const posthogHost = import.meta.env.VITE_POSTHOG_HOST

export const isPostHogConfigured = Boolean(posthogKey && posthogHost)

if (!posthogKey || !posthogHost) {
  if (import.meta.env.DEV) {
    const missingVariable = !posthogKey ? 'VITE_POSTHOG_KEY' : 'VITE_POSTHOG_HOST'
    console.error(
      `${missingVariable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingVariable} is configured`,
    )
  }
} else {
  posthog.init(posthogKey, {
    api_host: posthogHost,
    capture_exceptions: {
      capture_console_errors: false,
      capture_unhandled_errors: true,
      capture_unhandled_rejections: true,
    },
    logs: {
      serviceName: 'modu-air-web',
      environment: import.meta.env.MODE,
    },
  })

  if (isFirebaseConfigured) {
    let identifiedUserId: string | undefined

    onAuthStateChanged(auth, (user) => {
      if (!user) {
        if (identifiedUserId) {
          posthog.reset()
          identifiedUserId = undefined
        }
        return
      }

      if (identifiedUserId && identifiedUserId !== user.uid) {
        posthog.reset()
      }

      const personProperties: { email?: string; name?: string } = {}
      if (user.email) personProperties.email = user.email
      if (user.displayName) personProperties.name = user.displayName

      posthog.identify(user.uid, personProperties)
      identifiedUserId = user.uid
    })
  }
}

export default posthog
