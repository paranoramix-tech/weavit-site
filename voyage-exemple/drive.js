// Accès à Google Drive avec le scope `drive.file` du projet Google de Weavit : l'app voit donc ces fichiers.
const API = 'https://www.googleapis.com';
const FOLDER = 'application/vnd.google-apps.folder';

export class Drive {
  constructor(token) {
    this.token = token;
  }

  async call(path, { params = {}, ...options } = {}) {
    const url = `${API}${path}?${new URLSearchParams(params)}`;
    for (let attempt = 0; ; attempt++) {
      const response = await fetch(url, {
        ...options,
        headers: { ...options.headers, Authorization: `Bearer ${this.token}` },
      });
      if (response.ok) return response.json();
      const reason = (await response.json().catch(() => null))?.error?.message ?? '';
      const busy = response.status === 429 || response.status >= 500 || /rate limit/i.test(reason);
      if (!busy || attempt === 3) throw Object.assign(new Error(reason || `Erreur ${response.status}`), { status: response.status });
      await new Promise((done) => setTimeout(done, 1000 * 2 ** attempt));
    }
  }

  async account() {
    return (await this.call('/drive/v3/about', { params: { fields: 'user(emailAddress)' } })).user.emailAddress;
  }

  async list(q, fields) {
    const files = [];
    let pageToken;
    do {
      const params = { q: `${q} and trashed = false`, spaces: 'drive', pageSize: 1000, fields: `nextPageToken,files(${fields})` };
      if (pageToken) params.pageToken = pageToken;
      const page = await this.call('/drive/v3/files', { params });
      files.push(...page.files);
      pageToken = page.nextPageToken;
    } while (pageToken);
    return files;
  }

  /** Même recherche que l'app (GoogleDriveGateway.findOrCreateFolder). */
  async folder(parent, name) {
    const escaped = name.replaceAll('\\', '\\\\').replaceAll("'", "\\'");
    const [found] = await this.list(`name = '${escaped}' and mimeType = '${FOLDER}' and '${parent}' in parents`, 'id');
    if (found) return found.id;
    const created = await this.call('/drive/v3/files', {
      method: 'POST',
      params: { fields: 'id' },
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, mimeType: FOLDER, parents: [parent] }),
    });
    return created.id;
  }

  async create(metadata, content) {
    const boundary = `weavit-${crypto.randomUUID()}`;
    const body = new Blob([
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`,
      `--${boundary}\r\nContent-Type: ${metadata.mimeType}\r\n\r\n`,
      content,
      `\r\n--${boundary}--\r\n`,
    ]);
    const file = await this.call('/upload/drive/v3/files', {
      method: 'POST',
      params: { uploadType: 'multipart', fields: 'id' },
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body,
    });
    return file.id;
  }

  async replace(fileId, text) {
    await this.call(`/upload/drive/v3/files/${fileId}`, {
      method: 'PATCH',
      params: { uploadType: 'media', fields: 'id' },
      headers: { 'Content-Type': 'application/json' },
      body: text,
    });
  }
}
