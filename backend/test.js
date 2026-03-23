async function testQueue() {
  try {
    // Login user1
    const loginRes = await fetch('http://localhost:3001/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      })
    });
    const loginData = await loginRes.json();
    const token = loginData.access_token;

    // Add WhatsApp key
    const keyRes = await fetch('http://localhost:3001/whatsapp/key', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        appName: 'TestApp',
        apiKey: 'test-api-key',
        appId: 'test-app-id'
      })
    });
    const keyData = await keyRes.json();
    console.log('Add key:', keyData);

    // Send message
    const sendRes = await fetch('http://localhost:3001/whatsapp/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        to: '1234567890',
        message: 'Test message'
      })
    });
    const sendData = await sendRes.json();
    console.log('Send message:', sendData);

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testQueue();