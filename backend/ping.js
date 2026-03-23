fetch('http://localhost:3001')
  .then(res => res.text())
  .then(data => console.log('Server OK'))
  .catch(err => console.log('Server not responding'));