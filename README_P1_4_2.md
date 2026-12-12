# P1.4.2 — Source readability update

Stop the personal site, back up your current source, and extract this patch into the existing site directory. It contains only changed source files. No content, CMS YAML, navigation, credentials, Git configuration or academic files are replaced. The corrected recursive breadcrumb is retained unchanged. Run `hugo -D --config ./hugo.toml` then `./start_website.sh`. Review the homepage, blog, search, filters and CMS. No deployment configuration is included.

CSS and JavaScript syntax and shell syntax are checked; Hugo rendering is not tested here. Formatting may change insignificant HTML whitespace. No intentional visual redesign.
