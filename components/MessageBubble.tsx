// components/MessageBubble.tsx
export default function MessageBubble({ role, text }: { role: "user" | "bot"; text: string }) {
  const isUser = role === "user";
  return (
    <div className={`max-w-[80%] break-words ${isUser ? "ml-auto" : "mr-auto"}`}>
      <div
        className={`message p-3 rounded-lg ${isUser ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-900"}`}
      >
        <div className="text-sm whitespace-pre-wrap">{text}</div>
      </div>
    </div>
  );
}
