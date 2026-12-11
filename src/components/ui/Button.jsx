const Button = ({ title }) => {
  return (
    <button
      className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-medium transition"
    >
      {title}
    </button>
  );
}

export default Button;