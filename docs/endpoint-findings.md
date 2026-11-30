# Class endpoints: verified configuration

Observed November 30, 2026 with authorized course credentials. All three `/v1/models` discovery requests returned HTTP 200 and the advertised models. Earlier access blockers are resolved; Git history retains the earlier investigation.

| Role       | Base URL and route                              | Model                               | Observed response                                                                      |
| ---------- | ----------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------- |
| Chat       | `http://dobolyi.com:9001/v1/chat/completions`   | `cyankiwi/Qwen3.6-35B-A3B-AWQ-4bit` | `choices[0].message.content`, validated JSON                                           |
| Embeddings | `http://dobolyi.com:9002/v2/embed`              | `nvidia/Nemotron-3-Embed-1B-BF16`   | `embeddings.float`, finite 2048-dimensional vectors for both query and document inputs |
| Images     | `http://dobolyi.com:9006/v1/images/generations` | `black-forest-labs/FLUX.2-klein-4B` | Base64 PNG; 35 accepted cached text-free illustrations, compressed to WebP             |

The embedding request uses `texts`, `input_type: query|document`, `embedding_types: ["float"]` and `truncate: END`. Query and document formats stay consistent. The app does not use the alternative `/v1/embeddings` route.

Chat uses `chat_template_kwargs: {enable_thinking:false}`, `response_format: {type:"json_object"}`, temperature 0.2 and a 4096-token budget. Adam Birhane's live tests found that harder follow-ups could exhaust the previous budget on hidden reasoning and return empty final content. Disabling thinking fixed the observed failure. Only final content is consumed; reasoning and credentials are never logged or sent to the browser.

`CLASS_CHAT_API_KEY`, `CLASS_EMBED_API_KEY` and `CLASS_IMAGE_API_KEY` permit separate endpoint credentials; `CLASS_API_KEY` is a fallback. Origins and keys are server environment configuration, never client input or `NEXT_PUBLIC_*`. Port 9000 is reserved for Hermes and unused. The handout specifies HTTP; use the intended course network with fictional/non-sensitive inputs.

Document embeddings are cached per process and invalidated by endpoint/catalog changes. Provider timeouts, HTTP errors, empty output and invalid JSON fall back to the baseline. Invalid model output gets one correction attempt. Failure logs record only a category. Images are generated sequentially by an explicit development script, never per student request.

Evidence: `live-smoke-results.json`, `embedding-smoke-results.json`, `evaluation-results.json`, and adjacent image prompt metadata. These establish observed operation, not guaranteed future uptime or comprehensive model quality.

## Documentation references

- [NVIDIA embedding model card](https://huggingface.co/nvidia/Nemotron-3-Embed-1B-BF16)
- [vLLM chat API](https://docs.vllm.ai/en/stable/serving/online_serving/openai_compatible_server)
- [vLLM reasoning outputs](https://docs.vllm.ai/en/stable/features/reasoning_outputs)
- [vLLM-Omni image generation](https://docs.vllm.ai/projects/vllm-omni/en/stable/serving/image_generation_api)
