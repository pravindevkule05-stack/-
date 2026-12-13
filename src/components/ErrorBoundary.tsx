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
        <div className="flex min-h-screen items-center justify-center bg-[#991B1B] p-6 text-center text-[#0B0B0D]">
          <div className="max-w-md rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-6 shadow-xl">
            <h2 className="font-display text-xl font-bold text-[#0B0B0D]">
              TRENDY COLLECTION
            </h2>
            <p className="mt-2 text-sm text-[#4A3B2C]">
              माफ करा, डेटा लोड करताना तात्पुरती अडचण आली आहे. कृपया पृष्ठ रिफ्रेश करा.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-md bg-[#0B0B0D] px-5 py-2 text-sm font-semibold text-[#FDE047] hover:bg-[#1C1C22] cursor-pointer"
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
