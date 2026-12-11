const Input = ({
  type = "text",
  placeholder,
}) => {
  return (
    <input
      type={type}
      placeholder={placeholder}
      className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
    />
  );
}

export default Input;
