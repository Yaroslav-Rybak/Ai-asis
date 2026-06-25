export type AssistantInsight = {
  id: string;
  icon: string;
  theme: string;
};

export const assistantInsightDescriptors: AssistantInsight[] = [
  { id: "qr-share", icon: "📱", theme: "QR / цифрові оплати" },
  { id: "pos-syrve", icon: "🔗", theme: "POS інтеграція" },
  { id: "terminal", icon: "💳", theme: "Термінал expirenza by mono" },
  { id: "data-quality", icon: "📊", theme: "Якість аналітики" },
  { id: "ai-data", icon: "🤖", theme: "Дані для AI-помічника" },
  { id: "repeat-guests", icon: "🎯", theme: "Повторні гості" },
  { id: "weak-hours", icon: "🚀", theme: "Години недозавантаження" },
  { id: "management", icon: "💡", theme: "Управлінські рішення" },
];
