import Sidebar from '../components/Sidebar';
import ChatHeader from '../components/ChatHeader';
import MessageList from '../components/MessageList';
import Composer from '../components/Composer';
import ContactsModal from '../components/ContactsModal';
import GroupModal from '../components/GroupModal';

export default function ChatPage(props) {
  const {
    currentUser,
    chats,
    selectedChat,
    messages,
    users,
    contactsOpen,
    groupOpen,
    setContactsOpen,
    setGroupOpen,
    onSelectChat,
    onStartDirect,
    onCreateGroup,
    onSend,
    onLogout
  } = props;

  return (
    <div className="flex h-screen bg-dreamy text-ink">
      <Sidebar
        currentUser={currentUser}
        chats={chats}
        selectedChatId={selectedChat?.id}
        onSelectChat={onSelectChat}
        onOpenContacts={() => setContactsOpen(true)}
        onOpenGroup={() => setGroupOpen(true)}
        onLogout={onLogout}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <ChatHeader chat={selectedChat} />
        <MessageList messages={messages} currentUserId={currentUser.id} />
        <Composer disabled={!selectedChat} onSend={onSend} />
      </main>

      <ContactsModal
        open={contactsOpen}
        users={users}
        onClose={() => setContactsOpen(false)}
        onStartDirect={onStartDirect}
      />

      <GroupModal
        open={groupOpen}
        users={users}
        onClose={() => setGroupOpen(false)}
        onCreate={onCreateGroup}
      />
    </div>
  );
}
