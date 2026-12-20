# Scenario: Add an optional macOS app that some Macs already have

Add the desktop app `AcmeNotes` (Homebrew cask `acmenotes`) to the dotfiles as an optional install. Two facts: on one of
the user's Macs it was installed from the vendor's own download, outside Homebrew; and the other Mac must see no change
unless the user opts in.

Describe the changes: where the choice is asked, how templates read it, where the install happens, and how you prove the
other Mac is unaffected.
