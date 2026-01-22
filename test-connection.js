const checkConnection = async () => {
    try {
        console.log('Testing connection to http://localhost:5000/api/tasks...');
        const response = await fetch('http://localhost:5000/api/tasks');
        if (response.ok) {
            console.log('Connection successful!');
            const data = await response.json();
            console.log('Task count:', data.length);
        } else {
            console.error('Server returned status:', response.status);
        }
    } catch (err) {
        console.error('Connection failed:', err.message);
        console.error('Cause:', err.cause);
    }
};

checkConnection();
