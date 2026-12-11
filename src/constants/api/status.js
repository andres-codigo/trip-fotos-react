// A request's stage: the slices' thunk status, a message's send status and a form's send status
export const REQUEST_STATUS = Object.freeze({
	IDLE: 'idle',
	LOADING: 'loading',
	SUCCEEDED: 'succeeded',
	FAILED: 'failed',
	SENDING: 'sending',
	SENT: 'sent',
})
