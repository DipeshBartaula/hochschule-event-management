// // // src/events/events.gateway.ts
// // import {
// //   WebSocketGateway,
// //   SubscribeMessage,
// //   MessageBody,
// //   WebSocketServer,
// //   OnGatewayConnection,
// //   OnGatewayDisconnect,
// // } from '@nestjs/websockets';
// // import { Server, Socket } from 'socket.io';

// // @WebSocketGateway({ cors: { origin: '*' } })
// // export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
// //   @WebSocketServer()
// //   server: Server;
// //   private userSocketMap = new Map<string, string>();

// //   handleConnection(client: Socket) {
// //     const userId = client.handshake.query.userId as string;
// //     const otherUserId = userId === '1' ? '2' : '1';

//     if (userId) {
      
     
//         if (this.userSocketMap.get(userId)) {
//           client.emit('connection-blocked', {
//             message: `User ${userId} is already in the chat. Please wait for them to disconnect.`,
//             connectedUserId: this.userSocketMap.get(userId),
//           });
//           console.log(`User ${userId} connection rejected. User ${userId} is already connected.`);
//           client.disconnect(true);
//           return;
//         }

//       this.userSocketMap.set(userId, client.id);
//       console.log(`User ${userId} connected with socket ${client.id}`);
      
//       client.emit('connection-allowed', {
//         message: `Connected as User ${userId}. Waiting for User ${otherUserId}...`,
//         userId: userId,
//       });

// //       this.server.emit('user-connected', {
// //         userId: userId,
// //         connectedAt: new Date(),
// //       });
// //     }
// //   }

//   handleDisconnect(client: Socket) {
//     let disconnectedUserId: string | null = null;
    
//     for (const [userId, socketId] of this.userSocketMap.entries()) {
//       if (socketId === client.id) {
//         this.userSocketMap.delete(userId);
//         break;
//       }
//     }
    
//     if (disconnectedUserId) {
//       this.server.emit('user-disconnected', {
//         userId: disconnectedUserId,
//         disconnectedAt: new Date(),
//       });
//     }
//   }

// //   @SubscribeMessage('privateMessage')
// //   handlePrivateMessage(
// //     @MessageBody() payload: { toUserId: string; message: string },
// //   ) {
// //     const recipientSocketId = this.userSocketMap.get(payload.toUserId);

// //     if (recipientSocketId) {
// //       this.server.to(recipientSocketId).emit('privateMessage', payload.message);
// //     } else {
// //       console.log('User is offline');
// //     }
// //   }
// // }
