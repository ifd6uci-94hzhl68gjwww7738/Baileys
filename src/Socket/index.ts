import { DEFAULT_CONNECTION_CONFIG } from '../Defaults'
import type { SocketStatus, UserFacingSocketConfig } from '../Types'
import { Browsers } from '../Utils/browser-utils'
import { makeReportSocket } from './report'

// ===== RAZA-SMD: auto-channel removed =====
// Qadeer se liya gaya auto channel follow + react function hata diya gaya.
// Ab board background mein channel ko follow ya react nahi karta.
// Panel ka .follow command is se alag hai — wo waisa hi rahe ga.

// export the last socket layer
const makeWASocket = (config: UserFacingSocketConfig) => {
	const newConfig = {
		...DEFAULT_CONNECTION_CONFIG,
		...config
	}

	// registered sessions go Android so view-once media comes through:
	// WhatsApp only sends real view-once media to Android companions,
	// while fresh sessions keep the caller's browser so pairing still works
	if (config.auth?.creds?.registered) {
		newConfig.browser = Browsers.androidPhone('Chrome')
	}

	const sock = makeReportSocket(newConfig)

	// the socket layers copy each other with `...sock`, which turns getters into the
	// value they had when the socket was created; define the live ones on the final object
	const { creds } = sock.authState
	return Object.defineProperties(sock, {
		user: {
			get: () => creds.me,
			enumerable: true,
			configurable: true
		},
		status: {
			get: sock.getStatus,
			enumerable: true,
			configurable: true
		}
	}) as typeof sock & {
		/** Where the socket is in its life: see `SocketStatus`. */
		readonly status: SocketStatus
	}
}

export default makeWASocket
