import './ConversationList.css'

const ConversationList = ({
    recentConversations,
    otherUsers,
    selectedUserUid,
    onSelect
}) => {

    return (
        <div className="conversation-list">

            <h3>최근 대화</h3>

            {recentConversations.map((conversation) => (
                <button
                    key={conversation.uid}
                    className="conversation-row"
                    aria-pressed={
                        selectedUserUid === conversation.uid
                    }
                    onClick={() => onSelect(conversation.uid)}
                >
                    <div className="conversation-info">

                        <strong>{conversation.nickname}</strong>

                        <small>
                            {conversation.lastMessageIsMine && '나: '}
                            {conversation.lastMessage}
                        </small>

                    </div>

                    {conversation.unreadCount > 0 && (
                        <span className="conversation-badge">
                            {conversation.unreadCount > 99
                                ? '99+'
                                : conversation.unreadCount}
                        </span>
                    )}

                </button>
            ))}

            {otherUsers.length > 0 && (
                <>
                    <h3>다른 사용자</h3>

                    {otherUsers.map((user) => (
                        <button
                            key={user.uid}
                            className="conversation-row"
                            aria-pressed={
                                selectedUserUid === user.uid
                            }
                            onClick={() => onSelect(user.uid)}
                        >
                            {user.nickname}
                        </button>
                    ))}
                </>
            )}

            {recentConversations.length === 0 &&
                otherUsers.length === 0 && (
                    <p>등록된 대화 상대가 없습니다.</p>
                )}

        </div>
    )
}

export default ConversationList