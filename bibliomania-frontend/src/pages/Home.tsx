import { Link } from "react-router-dom";
import { Users, BookOpen, ArrowLeftRight } from "lucide-react";

const cards = [
  {
    title: "Leitores",
    description: "Gerenciar cadastro de leitores",
    icon: Users,
    path: "/leitores",
    color: "bg-blue-500",
    enabled: true,
  },
  {
    title: "Livros",
    description: "Catálogo e gestão de livros",
    icon: BookOpen,
    path: "/livros",
    color: "bg-green-500",
    enabled: false,
  },
  {
    title: "Empréstimos",
    description: "Controle de empréstimos e devoluções",
    icon: ArrowLeftRight,
    path: "/emprestimos",
    color: "bg-purple-500",
    enabled: false,
  },
];

export default function Home() {
  return (
    <div>
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Sistema de Gestão de Biblioteca
        </h2>
        <p className="text-gray-500">
          Gerencie leitores, livros e empréstimos de forma simples e eficiente.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        {cards.map((card) => {
          const Icon = card.icon;
          const content = (
            <div
              className={`bg-white rounded-xl shadow-sm border p-6 flex flex-col items-center gap-4 transition-all ${
                card.enabled
                  ? "hover:shadow-md hover:-translate-y-1 cursor-pointer"
                  : "opacity-50 cursor-not-allowed"
              }`}
            >
              <div
                className={`${card.color} p-4 rounded-full text-white`}
              >
                <Icon className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                {card.title}
              </h3>
              <p className="text-sm text-gray-500 text-center">
                {card.description}
              </p>
              {!card.enabled && (
                <span className="text-xs bg-gray-100 text-gray-400 px-2 py-1 rounded">
                  Em breve
                </span>
              )}
            </div>
          );
          return card.enabled ? (
            <Link key={card.path} to={card.path}>
              {content}
            </Link>
          ) : (
            <div key={card.path}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
