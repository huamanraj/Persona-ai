"use client";

import {
  Attachment,
  AttachmentData,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
} from "@/components/ai-elements/attachments";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorName,
  ModelSelectorTrigger,
} from "@/components/ai-elements/model-selector";
import type { PromptInputMessage } from "@/components/ai-elements/prompt-input";
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputBody,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputAttachments,
} from "@/components/ai-elements/prompt-input";
import { SpeechInput } from "@/components/ai-elements/speech-input";
import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import { DefaultChatTransport } from "ai";
import {
  CheckIcon,
  EraserIcon,
  MoonIcon,
  SunIcon,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const persons = [
  {
    id: "hitesh",
    name: "Hitesh",
    avatar:
      "https://stars.github.com/_next/image?url=https%3A%2F%2Favatars0.githubusercontent.com%2Fu%2F11613311%3Fs%3D400%26v%3D4&w=828&q=75",
  },
  {
    id: "piyush",
    name: "Piyush",
    avatar:
      "https://pbs.twimg.com/profile_images/1991479533946695684/uL2HzvWv_400x400.jpg",
  },
];

const MAX_INPUT_LENGTH = 2000;

const AttachmentItem = ({
  attachment,
  onRemove,
}: {
  attachment: AttachmentData;
  onRemove: (id: string) => void;
}) => {
  const handleRemove = useCallback(() => {
    onRemove(attachment.id);
  }, [onRemove, attachment.id]);

  return (
    <Attachment
      data={{ ...attachment, mediaType: attachment.type } as AttachmentData}
      onRemove={handleRemove}
    >
      <AttachmentPreview />
      <AttachmentRemove />
    </Attachment>
  );
};

const PromptInputAttachmentsDisplay = () => {
  const attachments = usePromptInputAttachments();

  const handleRemove = useCallback(
    (id: string) => {
      attachments.remove(id);
    },
    [attachments]
  );

  if (attachments.files.length === 0) {
    return null;
  }

  return (
    <Attachments variant="inline">
      {attachments.files.map((attachment) => (
        <AttachmentItem
          attachment={attachment}
          key={attachment.id}
          onRemove={handleRemove}
        />
      ))}
    </Attachments>
  );
};

const PersonItem = ({
  person,
  isSelected,
  onSelect,
}: {
  person: (typeof persons)[number];
  isSelected: boolean;
  onSelect: (id: string) => void;
}) => {
  const handleSelect = useCallback(() => {
    onSelect(person.id);
  }, [onSelect, person.id]);

  return (
    <ModelSelectorItem onSelect={handleSelect} value={person.id}>
      <img
        alt={person.name}
        className="size-6 rounded-full"
        src={person.avatar}
      />
      <ModelSelectorName className="text-base">{person.name}</ModelSelectorName>
      {isSelected ? (
        <CheckIcon className="ml-auto size-5" />
      ) : (
        <div className="ml-auto size-5" />
      )}
    </ModelSelectorItem>
  );
};

const ThemeToggle = () => {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = useCallback(() => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }, [isDark]);

  return (
    <button
      className="absolute top-4 right-4 z-10 rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
      onClick={toggle}
      type="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
    </button>
  );
};

const TypingIndicator = () => (
  <div className="flex items-center gap-1 px-4 py-3 text-muted-foreground">
    <span className="size-2 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
    <span className="size-2 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
    <span className="size-2 animate-bounce rounded-full bg-current" />
  </div>
);

const Chatbot = () => {
  const [selectedPerson, setSelectedPerson] = useState<string>(persons[0].id);
  const [personSelectorOpen, setPersonSelectorOpen] = useState(false);
  const [inputLength, setInputLength] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const chatsRef = useRef<Record<string, UIMessage[]>>({
    hitesh: [],
    piyush: [],
  });
  const currentPersonRef = useRef(selectedPerson);

  const { messages, sendMessage, setMessages, status, error, stop } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  useEffect(() => {
    chatsRef.current[currentPersonRef.current] = messages;
  }, [messages]);

  useEffect(() => {
    if (currentPersonRef.current !== selectedPerson) {
      stop();
      currentPersonRef.current = selectedPerson;
      setMessages(chatsRef.current[selectedPerson] ?? []);
    }
  }, [selectedPerson, setMessages, stop]);

  const handleSubmit = useCallback(
    (message: PromptInputMessage) => {
      const hasText = Boolean(message.text?.trim());
      const hasAttachments = Boolean(message.files?.length);

      if (!(hasText || hasAttachments)) {
        return;
      }

      if (message.text && message.text.length > MAX_INPUT_LENGTH) {
        toast.error(`Message too long. Maximum ${MAX_INPUT_LENGTH} characters allowed.`);
        return;
      }

      sendMessage(
        { text: message.text || "Sent with attachments" },
        { body: { persona: selectedPerson } }
      );
      setInputLength(0);
    },
    [sendMessage, selectedPerson]
  );

  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInputLength(event.target.value.length);
    },
    []
  );

  const handleTranscriptionChange = useCallback((transcript: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const current = textarea.value;
    const combined = current ? `${current} ${transcript}` : transcript;
    const truncated = combined.slice(0, MAX_INPUT_LENGTH);

    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      "value"
    )?.set;
    nativeInputValueSetter?.call(textarea, truncated);

    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    setInputLength(truncated.length);
    textarea.focus();
  }, []);

  const handlePersonSelect = useCallback((personId: string) => {
    setSelectedPerson(personId);
    setPersonSelectorOpen(false);
  }, []);

  const handleClearChat = useCallback(() => {
    setMessages([]);
    chatsRef.current[currentPersonRef.current] = [];
  }, [setMessages]);

  const isSubmitDisabled =
    status === "streaming" || status === "submitted";

  const selectedPersonData =
    persons.find((p) => p.id === selectedPerson) ?? persons[0];

  const placeholder = `Talk to ${selectedPersonData.name} sir...`;

  const showTypingIndicator =
    status === "submitted" &&
    messages.length > 0 &&
    messages[messages.length - 1]?.role === "user";

  const isAtLimit = inputLength >= MAX_INPUT_LENGTH;
  const showCounter = inputLength > MAX_INPUT_LENGTH * 0.8;

  return (
    <div className="relative mx-auto flex size-full max-w-4xl flex-col overflow-hidden px-4 sm:px-6 md:px-8 lg:px-16 py-3 md:py-6">
      <Conversation>
        <ThemeToggle />
        {messages.length > 0 && (
          <button
            className="absolute top-4 left-4 z-10 rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
            onClick={handleClearChat}
            type="button"
            aria-label="Clear chat history"
          >
            <EraserIcon size={18} />
          </button>
        )}
        <ConversationContent className="gap-4 p-3 pt-16 md:p-4 md:pt-16 md:gap-8">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <img
                alt={selectedPersonData.name}
                className="size-16 rounded-full"
                src={selectedPersonData.avatar}
              />
              <p className="text-lg font-medium">
                Chat with {selectedPersonData.name} sir
              </p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Ask anything about coding, career, web development, or just say
                hi. {selectedPersonData.name} sir Hinglish mein reply karenge.
              </p>
            </div>
          )}
          {messages.map((message) => (
            <Message from={message.role} key={message.id}>
              <MessageContent>
                {message.parts
                  .filter(
                    (part): part is { type: "text"; text: string } =>
                      part.type === "text"
                  )
                  .map((part, i) => (
                    <MessageResponse key={i}>{part.text}</MessageResponse>
                  ))}
              </MessageContent>
            </Message>
          ))}
          {showTypingIndicator && (
            <Message from="assistant">
              <div className="flex flex-col gap-2 text-sm text-foreground">
                <TypingIndicator />
              </div>
            </Message>
          )}
          {error && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error.message || "Something went wrong. Please try again."}
            </div>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <div className="shrink-0 pb-4">
        <div className="w-full">
          <PromptInput globalDrop multiple onSubmit={handleSubmit}>
            <PromptInputHeader>
              <PromptInputAttachmentsDisplay />
            </PromptInputHeader>
            <PromptInputBody>
              <PromptInputTextarea
                maxLength={MAX_INPUT_LENGTH}
                onChange={handleInputChange}
                placeholder={placeholder}
                ref={textareaRef}
              />
            </PromptInputBody>
            {showCounter && (
              <div
                className={`px-3 pb-1 text-right text-xs font-medium ${
                  isAtLimit ? "text-destructive" : "text-muted-foreground"
                }`}
              >
                {inputLength}/{MAX_INPUT_LENGTH}
                {isAtLimit && " — character limit reached"}
              </div>
            )}
            <PromptInputFooter>
              <PromptInputTools className="flex-wrap">
                <PromptInputActionMenu>
                  <PromptInputActionMenuTrigger />
                  <PromptInputActionMenuContent>
                    <PromptInputActionAddAttachments />
                  </PromptInputActionMenuContent>
                </PromptInputActionMenu>
                <SpeechInput
                  className="shrink-0"
                  onTranscriptionChange={handleTranscriptionChange}
                  size="icon-sm"
                  variant="ghost"
                />
                <ModelSelector
                  onOpenChange={setPersonSelectorOpen}
                  open={personSelectorOpen}
                >
                  <ModelSelectorTrigger className="flex items-center gap-2 rounded-lg border border-transparent px-4 py-2 text-base font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800">
                    <img
                      alt={selectedPersonData.name}
                      className="size-5 rounded-full"
                      src={selectedPersonData.avatar}
                    />
                    <ModelSelectorName>
                      {selectedPersonData.name}
                    </ModelSelectorName>
                  </ModelSelectorTrigger>
                  <ModelSelectorContent title="Select Persona">
                    <ModelSelectorList>
                      {persons.map((p) => (
                        <PersonItem
                          isSelected={selectedPerson === p.id}
                          key={p.id}
                          onSelect={handlePersonSelect}
                          person={p}
                        />
                      ))}
                    </ModelSelectorList>
                  </ModelSelectorContent>
                </ModelSelector>
              </PromptInputTools>
              <PromptInputSubmit disabled={isSubmitDisabled} status={status} />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
