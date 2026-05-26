interface PhoneFrameProps {
  children: React.ReactNode;
}

export default function PhoneFrame({ children }: PhoneFrameProps) {
  return (
    <div
      className="relative overflow-hidden shadow-2xl"
      style={{
        width: 320,
        height: 680,
        borderRadius: 42,
        border: "6px solid #dedede",
        background: "#f5f5f5",
      }}
    >
      {/* Notch / dynamic island */}
      <div className="absolute left-1/2 top-3 z-20 h-6 w-[90px] -translate-x-1/2 rounded-full bg-black" />


{/* Home indicator */}
      <div className="absolute bottom-2 left-1/2 z-20 h-1 w-[100px] -translate-x-1/2 rounded-full bg-black opacity-30" />

      {/* Screen content */}
      <div className="absolute inset-0 overflow-hidden rounded-[36px]">
        {children}
      </div>
    </div>
  );
}
