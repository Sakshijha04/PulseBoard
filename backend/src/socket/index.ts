import { Server }
from 'socket.io'

let io: Server


export function initSocket(
    server: any
) {

    io = new Server(server, {

        cors: {
            origin: '*'
        }
    })


    io.on(
        'connection',
        (socket) => {

            console.log(
                'socket connected',
                socket.id
            )


            // JOIN POLL ROOM

            socket.on(
                'join-poll',
                (pollId: string) => {

                    socket.join(
                        pollId
                    )
                }
            )


            // LEAVE POLL ROOM

            socket.on(
                'leave-poll',
                (pollId: string) => {

                    socket.leave(
                        pollId
                    )
                }
            )


            socket.on(
                'disconnect',
                () => {

                    console.log(
                        'socket disconnected'
                    )
                }
            )
        }
    )
}


export {
    io
}