export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="errorBanner" role="alert">
      {message}
    </div>
  )
}

