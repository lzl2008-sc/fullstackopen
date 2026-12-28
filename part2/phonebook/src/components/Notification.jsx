const Notification = ({ message }) => {
  if (!message) {
    return null
  }

  const isError = message.type === 'error'

  const style = {
    color: isError ? 'red' : 'green',
    background: 'lightgrey',
    fontSize: 20,
    borderStyle: 'solid',
    borderColor: isError ? 'red' : 'green',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  }

  return <div style={style}>{message.text}</div>
}

export default Notification