import { GoogleGenAI } from "@google/genai";

const getAI = () => {
  if (!process.env.API_KEY) {
    console.warn("API_KEY not found in env");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateBattleStartStory = async (round: number, enemyName: string): Promise<string> => {
  const ai = getAI();
  if (!ai) return `第 ${round} 关：准备迎战 ${enemyName}！`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        我们正在玩一个角色扮演自走棋游戏。主角是热血战士"小胡"和冷静法师"可文"。
        当前是第 ${round} 关。
        敌人是：${enemyName}。
        
        请生成一段简短、幽默的战前对话（中文），表现小胡和可文对自己处境的吐槽或者对敌人的评价。
        不超过50个字。格式为：
        小胡：...
        可文：...
      `,
    });
    return response.text || `第 ${round} 关：宿命的对决开始了！`;
  } catch (error) {
    console.error("Gemini API error:", error);
    return `第 ${round} 关：系统连接不稳定，但战斗必须继续！`;
  }
};

export const generateVictorySpeech = async (bossName: string): Promise<string> => {
  const ai = getAI();
  if (!ai) return "胜利！我们是最强的搭档！";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        主角小胡和可文刚刚打败了强大的Boss "${bossName}"。
        请生成一段简短的胜利感言（中文），体现两人合作的羁绊。
        不超过40个字。
      `,
    });
    return response.text || "胜利！一切都在计算之中（大概）。";
  } catch (error) {
    return "胜利属于我们！";
  }
};
