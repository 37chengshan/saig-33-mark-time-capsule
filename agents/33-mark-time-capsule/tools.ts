import { z } from 'zod'

export const label = '写信提示'

export const schema = z.object({
  question: z.string().max(140),
  suggestedArt: z.enum(['yellow-crane', 'jianghanguan', 'river-bridge', 'east-lake', 'bagong']).optional(),
})

export const instruction =
  '把贴合用户当下心境的一个温和写信唤醒问题写入 question（绝不代写信件正文，也不在工具参数中传输用户私密信件内容），可按话题附带 suggestedArt 武汉记忆配图建议。'
