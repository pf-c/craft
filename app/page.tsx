"use client"

import { SignInButton, SignUpButton, UserButton, useUser } from "@clerk/nextjs"

import { Button } from "@/components/ui/button"

export default function Page() {
  const { isSignedIn } = useUser()

  return (
    <div className="flex min-h-svh flex-col bg-background px-6 py-4">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 py-2">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Craft</p>
          <h1 className="text-lg font-semibold tracking-tight">App Forge</h1>
        </div>

        <div className="flex items-center gap-2">
          {!isSignedIn ? (
            <>
            <SignInButton mode="modal">
              <Button variant="outline">Sign in</Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button>Sign up</Button>
            </SignUpButton>
            </>
          ) : (
            <div className="flex items-center gap-3 rounded-full border px-3 py-2">
              <span className="text-sm text-muted-foreground">Signed in</span>
              <UserButton />
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center py-16">
        <div className="max-w-2xl space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Clerk authentication is ready
            </p>
            <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Build the app blueprint generator with secure user access.
            </h2>
            <p className="max-w-xl text-base leading-7 text-muted-foreground">
              Sign in or create a new account to start working with the app.
              Once authenticated, your user profile appears in the top-right
              corner.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {!isSignedIn ? (
              <>
              <SignUpButton mode="modal">
                <Button size="lg">Create account</Button>
              </SignUpButton>
              <SignInButton mode="modal">
                <Button size="lg" variant="outline">
                  I already have an account
                </Button>
              </SignInButton>
              </>
            ) : (
              <Button size="lg" variant="outline" asChild>
                <a href="/generate">Go to generator</a>
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
