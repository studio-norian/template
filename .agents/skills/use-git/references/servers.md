# Git on the Server

Source: [Pro Git, chapter 4](https://git-scm.com/book/en/v2/Git-on-the-Server-The-Protocols).

## Select a transport and hosting model

| Transport | Characteristics |
| --- | --- |
| Local path / `file://` | Filesystem access controls; local-path clones can use hardlinks, while file URLs use transport semantics. |
| SSH | Encrypted, authenticated transport; key/account management required. |
| Smart HTTP(S) | Git-aware backend behind a web server; supports authenticated writes and public reads. |
| Dumb HTTP | Static files plus generated server info; limited negotiation, mostly historical/read-only use. |
| `git://` daemon | Efficient anonymous transport, normally read-only; no inherent authentication or encryption. |

Self-hosting gives operational control but requires backups, updates, access control,
and availability work. Hosted services simplify operations but place data and access
under a provider. GitWeb is primarily a repository browser; GitLab and hosted forges
provide broader collaboration. Do not install a server when the request is merely
to configure a client remote.

## Bare repository

A shared Git repository is commonly bare: it has objects and refs but no checkout.
Initialize with `git init --bare project.git` or copy history using
`git clone --bare source project.git`. These create local destinations; publishing
or provisioning a remote server is a separate requested action.

Do not push into a normal repository's checked-out branch without understanding
its receive policy. Configure shared group permissions deliberately, not broad
world-writable access. Inspect `git rev-parse --is-bare-repository` when diagnosing.

## SSH setup procedure

1. Confirm server OS, account model, repository path, authorized users, and scope.
2. Reuse or generate the requested SSH key type with the current platform tools;
   upload only the public key. Never overwrite existing private keys blindly.
3. Configure authorized public keys and appropriate owner/mode permissions.
4. Create the bare repository and grant the intended account/group access.
5. For a dedicated Git account, evaluate `git-shell` and SSH restrictions rather
   than granting an unrestricted interactive shell by accident.
6. Verify server host identity, test read access, then test only the write action
   the user requested. Record the actual remote URL without embedded credentials.

The book shows Linux account and `authorized_keys` setup. Read its exact section
and current OS documentation before running privileged provisioning commands.

## HTTP, daemon, and web interfaces

Smart HTTP routes requests through `git-http-backend`; server environment, routing,
authentication, and repository filesystem permissions must agree. A web page being
reachable does not prove Git fetch/push endpoints work. Check read and receive paths
separately. Use current Apache/nginx/CGI deployment instructions, not historical
package names copied from examples.

Git daemon should expose only intended repositories; anonymous write service is
not a default. GitWeb browsing and GitLab application setup have separate permissions
and deployment requirements. Verify current provider/edition behavior for hosted
options; the book's UI screenshots and pricing are not current configuration contracts.

## Operational verification

Check clone/fetch from a fresh authorized client, intended authentication failures,
server hook behavior, and backup/restore coverage. Repositories alone do not contain
all issue/PR/user metadata stored by a forge. Avoid global permission changes to fix
one path without identifying the real ownership or authentication problem.
