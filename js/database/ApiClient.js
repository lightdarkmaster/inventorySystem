// The only file in the frontend that calls fetch().
// It turns network and HTTP failures into readable Error messages.
export class ApiClient {
  #baseUrl;

  constructor(baseUrl = '/api') {
    this.#baseUrl = String(baseUrl).replace(/\/$/, '');
  }

  get(path) {
    return this.#request('GET', path);
  }

  post(path, body) {
    return this.#request('POST', path, body);
  }

  put(path, body) {
    return this.#request('PUT', path, body);
  }

  del(path) {
    return this.#request('DELETE', path);
  }

  async #request(method, path, body) {
    const options = { method, headers: { Accept: 'application/json' } };

    if (body !== undefined) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }

    let response;
    try {
      response = await fetch(`${this.#baseUrl}${path}`, options);
    } catch {
      throw new Error('Cannot reach the server. Please make sure it is running (npm start).');
    }

    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      const message =
        data && typeof data.error === 'string'
          ? data.error
          : `Request failed with status ${response.status}.`;
      throw new Error(message);
    }

    return data;
  }
}

// One shared client instance for the whole frontend.
export const apiClient = new ApiClient('/api');
