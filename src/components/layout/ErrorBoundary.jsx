import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="container not-found" role="alert">
          <div>
            <p className="mono-label">Signal interrupted</p>
            <h1>Something on this screen failed.</h1>
            <p>
              The rest of the app is still running. Reload to reconnect, or head back to
              the console.
            </p>
            <div className="not-found__actions">
              <button type="button" className="btn btn--signal" onClick={() => window.location.reload()}>
                Reload
              </button>
              <a className="btn btn--ghost" href="/">
                Back to home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
