export type RealtimeUserMessage = {
	text: string
	images?: string[]
	files?: string[]
	ts: number
}

export class RealtimeMessageQueue implements AsyncIterableIterator<RealtimeUserMessage> {
	private queue: RealtimeUserMessage[] = []
	private readResolve?: (v: IteratorResult<RealtimeUserMessage>) => void
	private readReject?: (e: unknown) => void
	private started: boolean = false
	private isDone: boolean = false
	private hasError?: unknown

	enqueue(message: Omit<RealtimeUserMessage, "ts">) {
		const payload: RealtimeUserMessage = { ...message, ts: Date.now() }
		if (this.readResolve) {
			const cb = this.readResolve
			this.readResolve = undefined
			this.readReject = undefined
			cb({ done: false, value: payload })
		} else {
			this.queue.push(payload)
		}
	}

	done() {
		this.isDone = true
		if (this.readResolve) {
			const cb = this.readResolve
			this.readResolve = undefined
			this.readReject = undefined
			cb({ done: true, value: undefined as unknown as RealtimeUserMessage })
		}
	}

	error(err: unknown) {
		this.hasError = err
		if (this.readReject) {
			const cb = this.readReject
			this.readResolve = undefined
			this.readReject = undefined
			cb(err)
		}
	}

	hasItems(): boolean {
		return this.queue.length > 0
	}

	drain(): RealtimeUserMessage[] {
		const items = this.queue
		this.queue = []
		return items
	}

	[Symbol.asyncIterator](): AsyncIterableIterator<RealtimeUserMessage> {
		if (this.started) {
			throw new Error("Stream can only be iterated once")
		}
		this.started = true
		return this
	}

	next(): Promise<IteratorResult<RealtimeUserMessage>> {
		if (this.queue.length > 0) {
			return Promise.resolve({ done: false, value: this.queue.shift() as RealtimeUserMessage })
		}
		if (this.isDone) {
			return Promise.resolve({ done: true, value: undefined as unknown as RealtimeUserMessage })
		}
		if (this.hasError) {
			return Promise.reject(this.hasError)
		}
		return new Promise<IteratorResult<RealtimeUserMessage>>((resolve, reject) => {
			this.readResolve = resolve
			this.readReject = reject
		})
	}
}
