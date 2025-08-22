useEffect(() => {
  socket.emit("join_room", room);

  const receiveMessage = (data) => {
    setMessages((prev) => [...prev, data]);
  };

  socket.on("receive_message", receiveMessage);

  return () => {
    socket.off("receive_message", receiveMessage); // 👈 cleanup to avoid duplicates
  };
}, [room]);
