import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  ErrorBoundaryState
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false, message: ''};
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'अपेक्षित नसलेली त्रुटी आली.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FCFBF9] p-6 text-center text-[#1A1517]">
          <div className="max-w-md rounded-xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-[#7A1C33]">
              लकीता ब्लाउज टेलर्स
            </h2>
            <p className="mt-2 text-sm text-[#5E5256]">
              माफ करा, डेटा लोड करताना तात्पुरती अडचण आली आहे. कृपया पृष्ठ रिफ्रेश करा.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-md bg-[#7A1C33] px-5 py-2 text-sm font-medium text-white hover:bg-[#5E1426] cursor-pointer"
            >
              पुन्हा लोड करा
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
