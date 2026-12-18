import './MessageBubble.css'

const MessageBubble = ({
    sender,
    text,
    isMine,
    linkedPostTitle,
    onOpenPost
}) => {
    return (
        <div className={isMine ? 'message-bubble mine' : 'message-bubble other'}>
            <strong>{sender}</strong>
            <p>{text}</p>

            {/* 연결된 게시글이 있는 메시지에만 표시 */}
            {linkedPostTitle && (
                <button
                    type="button"
                    className="linked-post-button"
                    onClick={onOpenPost}
                    disabled={!onOpenPost}
                >
                    📋 연결 게시글: {linkedPostTitle}
                </button>
            )}
        </div>
    )
}

export default MessageBubble