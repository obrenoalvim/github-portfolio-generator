# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed

- Without experience in `portfolio.json`, the featured projects fill the right column instead of leaving it empty.
- Long repository names are cut on small screens instead of stretching the grid.
- The error screen has a "tentar novamente" button, hidden when the user does not exist.
- Switching quickly between profiles never shows the data of the previous one.
- A username GitHub does not know returns HTTP 404 with a "not found" page, instead of 200. Names that are not valid GitHub usernames are also 404, without calling GitHub.
- Website links typed on GitHub without `https://` opened a broken page inside the portfolio. They now open the site.
- `sections.about` only appeared when the GitHub profile also had a bio.
- `sections.featured` now follows the order you wrote and can include any of your repos.
- Line breaks in `experience[].summary` are kept.
- `social.linkedin` accepts the whole address as well as the handle.
- A `portfolio.json` with a wrong type in a field no longer takes the whole page down.
- A `primaryColor` too dark for the page is lightened until the text can be read.
- A failure at GitHub is no longer shown as "user not found", and an incomplete repo list is announced instead of showing 0 stars.
- The home field accepts `@username` and a profile address.

### Changed

- Repos, config and social accounts load at the same time, so the page opens sooner.
- Tests for these rules (`npm test`), also run in CI.

### Security

- Text from a GitHub profile could close the structured data tag and run a script in the page.
- Next.js updated from 15.5.20 to 15.5.31, which closes published security flaws.
