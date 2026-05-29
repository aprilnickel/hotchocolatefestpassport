export function RootFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-burgundy/20 bg-cream px-4 py-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-4xl flex-col gap-4 text-sm text-burgundy/80">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-xs sm:text-left">
            © {year} Sip Fest Passport
          </p>

          <a
            href="https://aprildawne.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm px-1 text-center hover:bg-burgundy/10 hover:text-burgundy sm:justify-end"
          >
            Made with{" "}
            <span className="inline-flex align-middle" role="img" aria-label="love">
              <svg
                className="inline-block size-4"
                viewBox="0 0 64 64"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden
              >
                <path
                  fill="currentColor"
                  d="M32 57.6c-.8 0-1.6-.3-2.2-.8c-2.3-2-4.6-3.9-6.6-5.6c-5.8-4.9-10.9-9.2-14.4-13.4C4.8 33 3 28.6 3 23.7c0-4.7 1.6-9.1 4.6-12.3s7.1-5 11.6-5c3.3 0 6.4 1.1 9.1 3.1c1.1.8 2 1.8 2.9 2.9c.4.5 1.1.5 1.5 0c.9-1.1 1.9-2 2.9-2.9c2.7-2.1 5.8-3.1 9.1-3.1c4.5 0 8.6 1.8 11.6 5s4.6 7.6 4.6 12.3c0 4.9-1.8 9.3-5.8 14c-3.5 4.2-8.6 8.5-14.4 13.4c-2 1.7-4.3 3.6-6.6 5.6c-.5.6-1.3.9-2.1.9"
                />
              </svg>
            </span>
            {" "}by{" "}
            <span className="underline hover:no-underline">aprildawne.com</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
