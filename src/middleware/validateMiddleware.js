module.exports = (rules) => {
  return (req, res, next) => {
    const errors = [];

    for (let field in rules) {
      const value = req.body[field];
      const ruleList = rules[field].split("|");

      ruleList.forEach((rule) => {
        if (rule === "required" && !value) {
          errors.push(`${field} is required`);
        }

        if (rule === "email" && value) {
          const emailRegex = /\S+@\S+\.\S+/;
          if (!emailRegex.test(value)) {
            errors.push(`${field} must be email`);
          }
        }

        if (rule.startsWith("min")) {
          const min = parseInt(rule.split(":")[1]);
          if (value && value.length < min) {
            errors.push(`${field} min ${min} characters`);
          }
        }
      });
    }

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    next();
  };
};
