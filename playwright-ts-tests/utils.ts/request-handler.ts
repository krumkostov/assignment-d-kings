import { APIRequestContext, expect } from '@playwright/test';

export class RequestHandler {
  private request: APIRequestContext;
  private baseUrl: string;
  private apiPath: string = '';
  private apiBody: object = {};

  constructor(request: APIRequestContext, baseUrl: string) {
    this.request = request;
    this.baseUrl = baseUrl;
  }

  // Set API endpoint path
  path(path: string) {
    this.apiPath = path;
    return this;
  }

  // Set request body
  body(body: object) {
    this.apiBody = body;
    return this;
  }

  // Send GET request
  async getRequest(expectedStatus: number) {
    const response = await this.request.get(`${this.baseUrl}${this.apiPath}`);

    expect(response.status()).toBe(expectedStatus);

    return await response.json();
  }

  // Send POST request
  async postRequest(expectedStatus: number) {
    const response = await this.request.post(`${this.baseUrl}${this.apiPath}`, {
      data: this.apiBody,
    });

    expect(response.status()).toBe(expectedStatus);

    return await response.json();
  }
}
