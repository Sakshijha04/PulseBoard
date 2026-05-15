import { createServer } from 'node:http'
import { createApplication } from './app/index.js'
import { initSocket }
from './socket/index.js'

async function main() {
    try {
        const server = createServer(createApplication())
        const PORT: number = Number(process.env.PORT)||8080

        initSocket(server)

        server.listen(PORT, () => {
            console.log(`Http server is running on PORT ${PORT}`)
        })
    } catch (error) {
        console.log(`Error starting http server`)
        throw error
    }
}

main()