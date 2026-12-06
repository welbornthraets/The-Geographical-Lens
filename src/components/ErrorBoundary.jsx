import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error(error, info?.componentStack)
  }

  render() {
    if (this.state.error && this.props.fallback !== undefined) return this.props.fallback
    if (this.state.error) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-abyss px-6 text-center">
          <p className="coordinate text-xs text-scan">SIGNAL LOST</p>
          <h1 className="font-display text-2xl text-paper">Something broke on this page</h1>
          <p className="max-w-sm text-sm text-muted">
            Try reloading. If this keeps happening, let us know on the Contact page.
          </p>
        </div>
      )
    }
    return this.props.children
  }
}
