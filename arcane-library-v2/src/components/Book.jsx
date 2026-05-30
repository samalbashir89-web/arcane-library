import { motion } from "framer-motion";

export default function Book(props) {

  return (

    <motion.div
      className={props.className}

      whileHover={{
        scale: 1.08,
        y: -10
      }}

      whileTap={{
        scale: 0.96
      }}

      onClick={props.onClick}
    >
      {props.title}
    </motion.div>

  );
}