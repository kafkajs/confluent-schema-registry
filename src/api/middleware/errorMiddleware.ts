import { Middleware, Response } from 'mappersmith'

interface ConfluenceResponse extends Omit<Response, 'data'> {
  data: () => {
    message: string
  }
}

class ResponseError extends Error {
  status: number
  unauthorized: boolean
  url: string

  constructor(clientName: string, response: ConfluenceResponse) {
    super(
      `${clientName} - ${response.data().message ||
        `Error, status ${response.status()}${response.data() ? `: ${response.data()}` : ''}`}`,
    )

    const request = response.request()
    this.name = this.constructor.name
    this.status = response.status()
    this.unauthorized = this.status === 401
    this.url = `${request.method()} ${request.url()}`
  }
}

const errorMiddleware: Middleware = ({ clientId }) => ({
  response: next =>
    next().catch((response: Response) => {
      // Mappersmith uses 400 for transport failures as well as HTTP Bad Request.
      const error = response.status() === 400 && response.error()
      throw error || new ResponseError(clientId ?? '', response)
    }),
})

export default errorMiddleware
