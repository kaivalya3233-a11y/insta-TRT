// test-ws.js
import WebSocket from 'ws';

// --- CONFIGURATION ---
// Replace with your actual server port (e.g., 3000, 8080, etc. from .env)
const PORT = 3000; 
// Replace with a valid ID of a Ticket you created
const TICKET_ID = '348de42a-3616-4b8d-aa85-32d988581614'; 
// Replace with a valid ID of a User (the sender)
const USER_ID = 'cf58d5cf-71a3-470c-ad13-b64a54572294'; 
// ---------------------

const ws = new WebSocket(`ws://localhost:${PORT}`);

ws.on('open', () => {
    console.log('--- CONNECTED TO SERVER ---');
    console.log('1. Waiting for initial TICKET_STATS_UPDATE...');

    // 2. Simulate client joining a chat room
    const joinMessage = JSON.stringify({
        type: 'JOIN_CHAT',
        ticketId: TICKET_ID
    });
    ws.send(joinMessage);
    console.log(`2. Sent JOIN_CHAT for Ticket: ${TICKET_ID}`);

    // 3. Simulate sending a new message after a short delay
    setTimeout(() => {
        const sendMessage = JSON.stringify({
            type: 'SEND_MESSAGE',
            ticketId: TICKET_ID,
            userId: USER_ID,
            content: 'Hello, testing the real-time chat functionality!'
        });
        ws.send(sendMessage);
        console.log(`3. Sent SEND_MESSAGE to Ticket: ${TICKET_ID}`);
    }, 1000); // Give time for the JOIN_CHAT to be processed
});

ws.on('message', (data) => {
    try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'TICKET_STATS_UPDATE') {
            console.log('\n--- RECEIVED TICKET_STATS_UPDATE ---');
            console.log(message.data);
        } else if (message.type === 'NEW_CHAT_MESSAGE') {
            console.log('\n--- RECEIVED NEW_CHAT_MESSAGE ---');
            console.log('Sender:', message.data.sender.first_name, message.data.sender.last_name);
            console.log('Content:', message.data.content);
            ws.close(); // Close connection after receiving the chat confirmation
        } else {
            console.log('Received unknown message type:', message);
        }
    } catch (e) {
        console.error('Error parsing received message:', data.toString());
    }
});

ws.on('error', (err) => {
    console.error('WebSocket error:', err.message);
});

ws.on('close', () => {
    console.log('\n--- CONNECTION CLOSED ---');
});