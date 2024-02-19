const recordExecutionTime = () => {
    const startTime = process.hrtime.bigint();
    return (key: string) => {
        const endTime = process.hrtime.bigint() - startTime;
        // Format time i.e "0s, 550.397174ms"
        // const executionTime = `${endTime / BigInt(1e9)}s, ${Number(endTime % BigInt(1e9)) / 1e6}ms`;
        const executionTime = `${endTime / BigInt(1e9)}`;
        return { [key]: executionTime };
    };
};

export default recordExecutionTime;
